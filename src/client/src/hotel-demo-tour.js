const tourExample = 'https://pannellum.org/documentation/examples/tour/'

export const hotelDemoTour = {
  firstScene: 'exterior',
  label: 'Demo tour',
  description: 'Explore five sample scenes using 360° photos from different locations.',
  scenes: [
    {
      id: 'exterior', label: 'Exterior',
      panorama: new URL('./assets/panorama-demo-exterior.jpg', import.meta.url).href,
      credit: { name: 'Mason Circle panorama', source: tourExample },
      yaw: 117,
      links: [{ to: 'reception', direction: 'forward', yaw: 134, pitch: -6 }],
    },
    {
      id: 'reception', label: 'Reception',
      panorama: new URL('./assets/panorama-demo-reception.jpg', import.meta.url).href,
      credit: { name: 'Pannellum tour sample', source: tourExample },
      yaw: 5,
      links: [
        { to: 'exterior', direction: 'back', yaw: -13, pitch: -6 },
        { to: 'corridor', direction: 'forward', yaw: 23, pitch: -6 },
      ],
    },
    {
      id: 'corridor', label: 'Corridor',
      panorama: new URL('./assets/panorama-demo.jpg', import.meta.url).href,
      credit: { name: 'ALMA Correlator Facility panorama', source: 'https://pannellum.org/documentation/examples/title-author/' },
      yaw: 0,
      links: [
        { to: 'reception', direction: 'back', yaw: -18, pitch: -6 },
        { to: 'standard-room', direction: 'forward', yaw: 18, pitch: -6 },
      ],
    },
    {
      id: 'standard-room', label: 'Standard Room',
      panorama: new URL('./assets/panorama-demo-standard.jpg', import.meta.url).href,
      credit: { name: 'Baltimore Museum of Art panorama', source: 'https://pannellum.org/documentation/examples/hot-spots/' },
      yaw: 0,
      links: [
        { to: 'corridor', direction: 'back', yaw: -18, pitch: -6 },
        { to: 'deluxe-room', direction: 'forward', yaw: 18, pitch: -6 },
      ],
    },
    {
      id: 'deluxe-room', label: 'Deluxe Room',
      panorama: new URL('./assets/panorama-demo-deluxe.jpg', import.meta.url).href,
      credit: { name: 'Pannellum compass sample', source: 'https://pannellum.org/documentation/examples/compass/' },
      yaw: 0,
      links: [{ to: 'standard-room', direction: 'back', yaw: -18, pitch: -6 }],
    },
  ],
  attribution: { author: 'Matthew Petroff', license: 'CC BY-SA 3.0', url: 'https://creativecommons.org/licenses/by-sa/3.0/' },
}
