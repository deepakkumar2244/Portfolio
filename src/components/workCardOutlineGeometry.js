export const CARD_OUTLINE = [[0, 21], [7, 14], [135, 14], [148, 3], [393, 3], [400, 10], [400, 405], [391, 414], [245, 414], [235, 405], [7, 405], [0, 398]];
export const CARD_FRAME_STYLE = { '--work-card-cut': 'polygon(' + CARD_OUTLINE.map(([x, y]) => x / 4 + '% ' + y / 4.2 + '%').join(', ') + ')' };

