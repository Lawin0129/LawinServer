const fs = require("fs");

// Set auto claim for a season pass
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    var ApplyProfileChanges = [];
    var StatChanged = false;

    if (req.body.seasonIds && req.body.bEnabled !== undefined) {
        for (var seasonId of req.body.seasonIds) {
            if (!profile.stats.attributes.hasOwnProperty("auto_spend_season_currency_ids")) {
                profile.stats.attributes.auto_spend_season_currency_ids = [];
            }
    
            if (req.body.bEnabled === true) {
                if (!profile.stats.attributes.auto_spend_season_currency_ids.includes(seasonId)) {
                    profile.stats.attributes.auto_spend_season_currency_ids.push(seasonId);
                    StatChanged = true;
                }
            } else {
                let index = profile.stats.attributes.auto_spend_season_currency_ids.indexOf(seasonId);
                if (index !== -1) {
                    profile.stats.attributes.auto_spend_season_currency_ids.splice(index, 1);
                    StatChanged = true;
                }
            }
        }
    }    

    if (StatChanged == true) {
        ApplyProfileChanges.push({
            "changeType": "statModified",
            "name": "auto_spend_season_currency_ids",
            "value": profile.stats.attributes.auto_spend_season_currency_ids
        })

        profile.rvn += 1;
        profile.commandRevision += 1;

        fs.writeFileSync(`./profiles/${req.query.profileId || "athena"}.json`, JSON.stringify(profile, null, 2));
    }

    return {
        profileChanges: ApplyProfileChanges
    };
};
