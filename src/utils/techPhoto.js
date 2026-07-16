export const getTechPhoto = (id, foto) => {
  if (foto?.[0]?.url) return foto[0].url;
  const n = id
    ? (id.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % 70) + 1
    : 1;
  return `https://randomuser.me/api/portraits/men/${n}.jpg`;
};
