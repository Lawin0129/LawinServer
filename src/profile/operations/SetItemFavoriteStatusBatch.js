const Profile = require("../wrappers/profile");

// Set multiple items favorite
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.itemIds) {
        for (var i in req.body.itemIds) {
            profileHandler.changeItemAttribute(req.body.itemIds[i], "favorite", req.body.itemFavStatus[i] || false);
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
