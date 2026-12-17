/* Animal categories. Add a new one by adding an entry here.
   Only rabbits have color genetics, the ARBA panel and ear length built in.
   Genetics, breed standards and registries for other animals are a later research item. */
window.SPECIES = [
  { id: "rabbit", label: "Rabbits", one: "Rabbit", icon: "🐇", male: "Buck", female: "Doe", young: "kits", group: "litter", genetics: true, arba: true,
    extra: [{ k: "earLength", label: "Ear length" }] },
  { id: "bird", label: "Birds & Parrots", one: "Bird", icon: "🦜", male: "Male", female: "Female", young: "chicks", group: "clutch", genetics: false,
    extra: [{ k: "band", label: "Leg band no." }] },
  { id: "dog", label: "Dogs", one: "Dog", icon: "🐕", male: "Male", female: "Female", young: "puppies", group: "litter", genetics: false,
    extra: [{ k: "microchip", label: "Microchip no." }] },
  { id: "reptile", label: "Lizards & Reptiles", one: "Reptile", icon: "🦎", male: "Male", female: "Female", young: "hatchlings", group: "clutch", genetics: false,
    extra: [{ k: "morph", label: "Morph / pattern" }, { k: "length", label: "Length" }] }
];
window.speciesOf = function (r) { const id = (r && r.species) || "rabbit"; return SPECIES.find(s => s.id === id) || SPECIES[0]; };
window.speciesById = function (id) { return SPECIES.find(s => s.id === id) || SPECIES[0]; };
// Internally the old code stores sex as "Buck"/"Doe". For other animals we show Male/Female.
window.sexLabel = function (r) { const s = speciesOf(r); return r.sex === "Buck" ? s.male : r.sex === "Doe" ? s.female : (r.sex || "Unknown"); };
window.sexSymbol = function (r) { return r.sex === "Buck" ? "♂" : r.sex === "Doe" ? "♀" : ""; };
