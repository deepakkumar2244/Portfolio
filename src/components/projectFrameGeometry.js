export const FRAME_WIDTH = 530;
export const FRAME_HEIGHT = 322;

export const OUTER = [
  [0, 38], [24, 14], [86, 14], [97, 4], [202, 4], [214, 14], [491, 14], [522, 45],
  [522, 125], [530, 137], [530, 190], [522, 200], [522, 279], [493, 308], [430, 308],
  [417, 318], [245, 318], [233, 308], [27, 308], [0, 281], [0, 195], [8, 184], [8, 139], [0, 128],
];
export const SCREEN = [
  [16, 46], [34, 27], [480, 27], [507, 53], [507, 132], [515, 144],
  [515, 183], [507, 193], [507, 271], [484, 295], [34, 295], [15, 275],
  [15, 201], [23, 189], [23, 134], [16, 122],
];
export const RAILS = [[0, 2], [3, 4], [5, 6], [7, 9], [10, 13], [15, 16], [17, 18], [19, 20]];
export const pointList = points => points.map(point => point.join(',')).join(' ');
const polygon = (points, x, y, width, height) => 'polygon(' + points.map(([px, py]) =>
  ((px - x) / width * 100) + '% ' + ((py - y) / height * 100) + '%').join(', ') + ')';

const SCREEN_BOX = { left: 15, top: 27, right: 515, bottom: 295 };
export const FRAME_STYLE = { '--frame-clip': polygon(OUTER, 0, 0, FRAME_WIDTH, FRAME_HEIGHT) };
export const SCREEN_STYLE = {
  '--screen-clip': polygon(SCREEN, SCREEN_BOX.left, SCREEN_BOX.top, SCREEN_BOX.right - SCREEN_BOX.left, SCREEN_BOX.bottom - SCREEN_BOX.top),
  inset: [SCREEN_BOX.top / FRAME_HEIGHT, (FRAME_WIDTH - SCREEN_BOX.right) / FRAME_WIDTH,
    (FRAME_HEIGHT - SCREEN_BOX.bottom) / FRAME_HEIGHT, SCREEN_BOX.left / FRAME_WIDTH].map(ratio => ratio * 100 + '%').join(' '),
};

