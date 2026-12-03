const Profile = require("../wrappers/profile");

// Modify schematic perk STW
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.targetItemId && req.body.alterationId) {
        if (!profile.items[req.body.targetItemId].attributes.alterations) {
            profile.items[req.body.targetItemId].attributes.alterations = ["","","","","",""];
        }

        profile.items[req.body.targetItemId].attributes.alterations[req.body.alterationSlot] = req.body.alterationId;
        profileHandler.changeItemAttribute(req.body.targetItemId, "alterations", profile.items[req.body.targetItemId].attributes.alterations);
        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "campaign"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
