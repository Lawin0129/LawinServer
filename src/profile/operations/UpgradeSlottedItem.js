const Profile = require("../wrappers/profile");

// Level slotted item up STW
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.targetItemId) {
        if (req.body.desiredLevel) {
            var new_level = Number(req.body.desiredLevel);

            profileHandler.changeItemAttribute(req.body.targetItemId, "level", new_level);
        } else {
            profileHandler.changeItemAttribute(req.body.targetItemId, "level", profile.items[req.body.targetItemId].attributes.level + 1);
        }
        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "collection_book_people0"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
