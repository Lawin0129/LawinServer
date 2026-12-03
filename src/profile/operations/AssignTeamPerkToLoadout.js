const Profile = require("../wrappers/profile");

// Equip team perk STW
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.loadoutId) {
        profileHandler.changeItemAttribute(req.body.loadoutId, "team_perk", req.body.teamPerkId || "");
        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile("./profiles/campaign.json");
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};

// this operation always uses the campaign profile
module.exports.profileId = "campaign";
