const Profile = require("../wrappers/profile");

// Set Active Archetype (e.g. main vehicle in v30.00+)
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.archetypeGroup) {
        if (!profile.stats.attributes.hasOwnProperty("loadout_archetype_values")) {
            profile.stats.attributes.loadout_archetype_values = {}
        }

        profile.stats.attributes.loadout_archetype_values[req.body.archetypeGroup] = req.body.archetype || "";
        profileHandler.changeStat("loadout_archetype_values", profile.stats.attributes.loadout_archetype_values);

        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "athena"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
