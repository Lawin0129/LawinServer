const Profile = require("../wrappers/profile");

// Buy skill tree perk STW
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.nodeId) {
        profileHandler.addItem({
            "templateId": `HomebaseNode:${req.body.nodeId}`,
            "attributes": {
                "item_seen": true
            },
            "quantity": 1
        });

        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "profile0"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
