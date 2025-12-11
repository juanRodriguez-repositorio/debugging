export const weaponImages = {};

const weaponNames = ["pistol", "rifle", "sniper", "laser", "shotGun"];
weaponNames.forEach(name => {
  const img = new Image();
  img.src = `/assets/weapons/${name}.png`;
  weaponImages[name] = img;
});