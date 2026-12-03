const Profile = require("../wrappers/profile");

// Mark item as seen
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.itemIds) {
        for (var i in req.body.itemIds) {
            if (!req.body.itemIds[i]) {
                continue;
            }

            if (!profile.items.hasOwnProperty(req.body.itemIds[i])) {
                continue;
            }

            profileHandler.changeItemAttribute(req.body.itemIds[i], "item_seen", true);
        }
        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "athena"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
