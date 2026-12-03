const Profile = require("../wrappers/profile");

// Upgrade levels STW
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;
    var CreateHomebaseNode = true;
    
    if (req.body.nodeId) {
        for (var key in profile.items) {
            if (profile.items[key].templateId.toLowerCase() == req.body.nodeId.toLowerCase()) {
                profileHandler.changeItemQuantity(key, profile.items[key].quantity + 1);

                CreateHomebaseNode = false;
            }
        }

        if (CreateHomebaseNode == true) {
            profileHandler.addItem({
                "templateId": req.body.nodeId,
                "attributes": {
                    "item_seen": false
                },
                "quantity": 1
            });
        }
    }

    StatChanged = true;

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "campaign"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
