const axios = require("axios");

const getReqRaw = (url) => {
    return axios.get(`${url}`, { responseType: "arraybuffer" });
}

module.exports = {
    downloadFromEpic: (path) => {
        return getReqRaw(`https://download.epicgames.com${path}`);
    },
    getFromEpicCosmo: (path) => {
        return getReqRaw(`https://cosmo.fdeb.live.use1a.on.epicgames.com${path}`);
    },
    getFromFortniteApi: (path) => {
        return getReqRaw(`https://fortnite-api.com${path}`);
    }
};
