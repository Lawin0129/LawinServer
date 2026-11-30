const fs = require("fs");

// Assigning a Schematic to Defender
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    var ApplyProfileChanges = [];
    var StatChanged = false;

    if (req.body.defenderId) {
        profile.items[req.body.defenderId].attributes.weapon_schematic = req.body.weaponSchematicId || "";
        StatChanged = true;
    }

    if (StatChanged == true) {
        profile.rvn += 1;
        profile.commandRevision += 1;

        ApplyProfileChanges.push({
            "changeType": "itemAttrChanged",
            "itemId": req.body.defenderId,
            "attributeName": "weapon_schematic",
            "attributeValue": profile.items[req.body.defenderId].attributes.weapon_schematic
        })

        fs.writeFileSync(`./profiles/${req.query.profileId || "campaign"}.json`, JSON.stringify(profile, null, 2));
    }

    return {
        profileChanges: ApplyProfileChanges
    };
};
