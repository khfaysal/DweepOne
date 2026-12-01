param(
  [Parameter(Mandatory = $true)][string]$InputPath,
  [string]$OutputDir = 'geography-candidates'
)

$ErrorActionPreference = 'Stop'
[xml]$osm = Get-Content -LiteralPath $InputPath -Raw
$nodes = @{}
foreach ($node in $osm.osm.node) { $nodes[[string]$node.id] = $node }
$categories = @('boundaries', 'roads', 'footpaths', 'buildings', 'beaches', 'lodging', 'restaurants', 'ferries', 'attractions', 'emergency')
$features = @{}
foreach ($category in $categories) { $features[$category] = [System.Collections.Generic.List[object]]::new() }
$seen = [System.Collections.Generic.HashSet[string]]::new()

function TagsOf($element) {
  $tags = @{}
  foreach ($tag in @($element.tag)) { if ($null -ne $tag -and $tag.k) { $tags[[string]$tag.k] = [string]$tag.v } }
  return $tags
}

function CategoryOf($tags) {
  if ($tags.natural -eq 'coastline') { return 'boundaries' }
  if ($tags.amenity -eq 'ferry_terminal') { return 'ferries' }
  if ($tags.amenity -in @('hospital', 'clinic', 'doctors', 'pharmacy', 'police', 'fire_station') -or $tags.ContainsKey('emergency')) { return 'emergency' }
  if ($tags.amenity -eq 'restaurant') { return 'restaurants' }
  if ($tags.tourism -in @('hotel', 'guest_house', 'hostel', 'motel', 'chalet', 'apartment') -or $tags.leisure -eq 'resort') { return 'lodging' }
  if ($tags.natural -eq 'beach') { return 'beaches' }
  if ($tags.tourism -in @('attraction', 'viewpoint', 'museum', 'information', 'gallery')) { return 'attractions' }
  if ($tags.highway -in @('path', 'footway', 'pedestrian', 'steps', 'track', 'bridleway')) { return 'footpaths' }
  if ($tags.ContainsKey('highway') -and $tags.highway -ne 'rest_area') { return 'roads' }
  if ($tags.ContainsKey('building') -and $tags.building -ne 'no') { return 'buildings' }
  return $null
}

function AddFeature($element, $elementType) {
  $tags = TagsOf $element
  $category = CategoryOf $tags
  if (-not $category) { return }
  $id = "$elementType/$($element.id)"
  if (-not $seen.Add($id)) { return }
  if ($elementType -eq 'node') {
    $geometry = @{ type = 'Point'; coordinates = @([double]$element.lon, [double]$element.lat) }
  } else {
    $coordinates = @($element.nd | ForEach-Object {
      $node = $nodes[[string]$_.ref]
      if (-not $node) { throw "Missing node $($_.ref) in $id" }
      ,@([double]$node.lon, [double]$node.lat)
    })
    $closed = $element.nd.Count -ge 4 -and $element.nd[0].ref -eq $element.nd[-1].ref
    $polygon = $closed -and $category -notin @('roads', 'footpaths')
    if ($category -eq 'boundaries' -and -not $closed) { throw "Open coastline $id; review its relation before publishing" }
    if ($polygon) { $geometry = @{ type = 'Polygon'; coordinates = @(,$coordinates) } }
    else { $geometry = @{ type = 'LineString'; coordinates = $coordinates } }
  }
  $name = if ($tags['name:en']) { $tags['name:en'] } elseif ($tags.name) { $tags.name } else { $null }
  $kind = if ($tags.highway) { $tags.highway } elseif ($tags.tourism) { $tags.tourism } elseif ($tags.amenity) { $tags.amenity } elseif ($tags.natural) { $tags.natural } elseif ($tags.leisure) { $tags.leisure } else { $tags.building }
  $properties = @{ osmId = $id; name = $name; kind = $kind }
  foreach ($key in @('height', 'building:levels', 'min_height', 'building:min_level', 'roof:height', 'source:height', 'building')) {
    if ($tags.ContainsKey($key)) { $properties[$key] = $tags[$key] }
  }
  $features[$category].Add(@{
    type = 'Feature'; id = $id; geometry = $geometry
    properties = $properties
  })
}

foreach ($way in $osm.osm.way) { AddFeature $way 'way' }
foreach ($node in $osm.osm.node) { AddFeature $node 'node' }
New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
foreach ($category in $categories) {
  $collection = @{ type = 'FeatureCollection'; features = @($features[$category].ToArray()) }
  $json = ConvertTo-Json -InputObject $collection -Depth 100 -Compress
  [System.IO.File]::WriteAllText((Join-Path (Resolve-Path $OutputDir) "$category.geojson"), $json + "`n", [System.Text.UTF8Encoding]::new($false))
  Write-Output "$category $($features[$category].Count)"
}
