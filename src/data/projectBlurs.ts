// 16px-wide copies of the pictures at the top of /projects, small enough to travel inside the page
// and hold each picture's place until it arrives (ProjectCards.tsx). Keyed by the picture. One is
// needed for each card in the first row; projectBlurs.test.ts fails if one is missing. To make one:
//   cwebp -q 50 -resize 16 0 public/<picture> -o blur.webp && base64 -i blur.webp
export const PROJECT_BLURS: Record<string, string> = {
  "/posting-triage-demo-poster.png": "data:image/webp;base64,UklGRjIAAABXRUJQVlA4ICYAAADQAQCdASoQAAUAAsBMJaQAAxZrpvx5YAD+8ysVeBUCHEJ9x9AAAA==",
  "/route-impact-card-poster.png": "data:image/webp;base64,UklGRkIAAABXRUJQVlA4IDYAAABQAgCdASoQAAoAAsBMJZQBTAA8N02pghG96gAA/vkW5tfxUGGCQ0nTfBnnnvKfXe0MH/0AAAA=",
  "/multi-link-demo-poster.png": "data:image/webp;base64,UklGRi4AAABXRUJQVlA4ICIAAABQAQCdASoQAAoAAsBMJZwABAAAAP71mPKBFmRTNY+1sAAA",
};
