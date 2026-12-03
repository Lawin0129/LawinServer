const Profile = require("../wrappers/profile");

// Set hero variants STW
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.outfitVariants && req.body.backblingVariants && req.body.heroItem) {
        profileHandler.changeItemAttribute(req.body.heroItem, "outfitvariants", req.body.outfitVariants);
        profileHandler.changeItemAttribute(req.body.heroItem, "backblingvariants", req.body.backblingVariants);
        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "campaign"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
