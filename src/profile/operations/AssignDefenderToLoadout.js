const fs = require("fs");

// Defender equipping STW
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    var ApplyProfileChanges = [];
    var StatChanged = false;

    if (req.body.loadoutId && req.body.slotName) {
        var TargetSlot = req.body.slotName.toLowerCase();
        var DefenderIDLower = req.body.defenderId.toLowerCase();
        var ValidSlots = ["defenderslot1", "defenderslot2", "defenderslot3"];

        if (ValidSlots.includes(TargetSlot)) {
            var CrewMembers = profile.items[req.body.loadoutId].attributes.crew_members;

            for (var slot of ValidSlots) {
                if (CrewMembers[slot] && CrewMembers[slot].toLowerCase() == DefenderIDLower) {
                    CrewMembers[slot] = "";
                }
            }

            CrewMembers[TargetSlot] = req.body.defenderId;
            StatChanged = true;
        }
    }

    if (StatChanged == true) {
        profile.rvn += 1;
        profile.commandRevision += 1;

        ApplyProfileChanges.push({
            "changeType": "itemAttrChanged",
            "itemId": req.body.loadoutId,
            "attributeName": "crew_members",
            "attributeValue": profile.items[req.body.loadoutId].attributes.crew_members
        })

        fs.writeFileSync(`./profiles/${req.query.profileId || "campaign"}.json`, JSON.stringify(profile, null, 2));
    }

    return {
        profileChanges: ApplyProfileChanges
    };
};
