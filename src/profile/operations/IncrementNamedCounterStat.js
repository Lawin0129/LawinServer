const Profile = require("../wrappers/profile");

// Increase a named counter value (e.g. when selecting a game mode)
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.counterName && profile.stats.attributes.hasOwnProperty("named_counters")) {
        if (profile.stats.attributes.named_counters.hasOwnProperty(req.body.counterName)) {
            profile.stats.attributes.named_counters[req.body.counterName].current_count += 1;
            profile.stats.attributes.named_counters[req.body.counterName].last_incremented_time = new Date().toISOString();
            profileHandler.changeStat("named_counters", profile.stats.attributes.named_counters);

            StatChanged = true;
        }
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "profile0"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
