const Profile = require("../wrappers/profile");

// Reset item STW
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.targetItemId) {
        profile.items[req.body.targetItemId].templateId = `${profile.items[req.body.targetItemId].templateId.replace(/\d$/, '')}1`
        profile.items[req.body.targetItemId].attributes.level = 1;
        profile.items[req.body.targetItemId].attributes.refundable = false;

        profileHandler.addItem(profile.items[req.body.targetItemId]);
        profileHandler.removeItem(req.body.targetItemId);

        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "campaign"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
