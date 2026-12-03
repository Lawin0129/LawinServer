const Profile = require("../wrappers/profile");

// Modify quickbar STW
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.primaryQuickbarChoices) {
        for (var i in req.body.primaryQuickbarChoices) {
            let a = Number(i) + 1;
            var value = [req.body.primaryQuickbarChoices[i].replace(/-/ig, "").toUpperCase()];
            if (req.body.primaryQuickbarChoices[i] == "") {
                value = [];
            }

            profile.stats.attributes.player_loadout.primaryQuickBarRecord.slots[a].items = value;
        }

        StatChanged = true;
    }

    if (typeof req.body.secondaryQuickbarChoice == "string") {
        var value = [req.body.secondaryQuickbarChoice.replace(/-/ig, "").toUpperCase()];
        if (req.body.secondaryQuickbarChoice == "") {
            value = [];
        }

        profile.stats.attributes.player_loadout.secondaryQuickBarRecord.slots[5].items = value;

        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.changeStat("player_loadout", profile.stats.attributes.player_loadout);

        profileHandler.saveProfile(`./profiles/${req.query.profileId || "theater0"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
