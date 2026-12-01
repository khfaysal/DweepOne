// Saint Martin and Chera Dwip; bbox order is south,west,north,east.
// Run once for a reviewed export, never from the visitor app.
[out:json][timeout:90];
(
  // Coastlines and island relation
  way["natural"="coastline"](20.568,92.305,20.649,92.350);
  relation(3486072);
  // Roads, footpaths, walking route relations
  way["highway"](20.568,92.305,20.649,92.350);
  relation["route"~"^(foot|hiking)$"](20.568,92.305,20.649,92.350);
  // Buildings
  way["building"](20.568,92.305,20.649,92.350);
  // Beaches
  nwr["natural"="beach"](20.568,92.305,20.649,92.350);
  // Hotels, guest houses and resorts
  nwr["tourism"~"^(hotel|guest_house|hostel|motel|chalet|apartment)$"](20.568,92.305,20.649,92.350);
  nwr["leisure"="resort"](20.568,92.305,20.649,92.350);
  // Restaurants and ferry terminals
  nwr["amenity"="restaurant"](20.568,92.305,20.649,92.350);
  nwr["amenity"="ferry_terminal"](20.568,92.305,20.649,92.350);
  // Visitor attractions
  nwr["tourism"~"^(attraction|viewpoint|museum|information|gallery)$"](20.568,92.305,20.649,92.350);
  // Emergency and medical facilities
  nwr["amenity"~"^(hospital|clinic|doctors|pharmacy|police|fire_station)$"](20.568,92.305,20.649,92.350);
  nwr["emergency"](20.568,92.305,20.649,92.350);
);
out body geom;
