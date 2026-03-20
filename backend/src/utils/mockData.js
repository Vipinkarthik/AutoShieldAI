const cityZones = {
  Bengaluru: ["BTM", "Koramangala", "HSR", "Indiranagar", "Whitefield", "Yelahanka"],
  Hyderabad: ["Madhapur", "Gachibowli", "Kukatpally", "Ameerpet", "Kondapur", "Secunderabad"],
  Chennai: ["AnnaNagar", "Velachery", "Tnagar", "OMR", "Tambaram", "Adyar"]
};

const getRandom = (min, max) => Math.random() * (max - min) + min;

const buildDisruptionSnapshot = (zone) => {
  const rainfall = Number(getRandom(0, 90).toFixed(1));
  const aqi = Math.round(getRandom(70, 420));
  const orderDropPercent = Math.round(getRandom(5, 80));
  const order_density = Number((1 - orderDropPercent / 100).toFixed(2));
  const temperature = Number(getRandom(18, 42).toFixed(1));
  const slots = ["morning", "afternoon", "evening", "night"];
  const time_of_day = slots[new Date().getHours() < 12 ? 0 : new Date().getHours() < 16 ? 1 : new Date().getHours() < 21 ? 2 : 3];

  return {
    zone,
    weather: {
      rainfall,
      temperature
    },
    pollution: {
      aqi
    },
    orders: {
      orderDropPercent,
      order_density
    },
    time_of_day
  };
};

module.exports = { cityZones, buildDisruptionSnapshot };
