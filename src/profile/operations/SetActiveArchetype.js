const fs = require("fs");

// Set Active Archetype (e.g. main vehicle in v30.00+)
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    var ApplyProfileChanges = [];
    var StatChanged = false;

    if (req.body.archetypeGroup) {
        if (!profile.stats.attributes.hasOwnProperty("loadout_archetype_values")) {
            profile.stats.attributes.loadout_archetype_values = {}
        }

        profile.stats.attributes.loadout_archetype_values[req.body.archetypeGroup] = req.body.archetype || "";

        StatChanged = true;
    }

    if (StatChanged == true) {
        profile.rvn += 1;
        profile.commandRevision += 1;

        ApplyProfileChanges.push({
            "changeType": "statModified",
            "name": "loadout_archetype_values",
            "value": profile.stats.attributes.loadout_archetype_values
        })

        fs.writeFileSync(`./profiles/${req.query.profileId || "athena"}.json`, JSON.stringify(profile, null, 2));
    }

    return {
        profileChanges: ApplyProfileChanges
    };
};
