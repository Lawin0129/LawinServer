const Profile = require("../wrappers/profile");

// Set BR Locker 2
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    try {
        const ReturnVariantsAsString = JSON.stringify(req.body.variantUpdates || [])

        if (ReturnVariantsAsString.includes("active")) {
            var new_variants = [
                {
                    "variants": []
                }
            ];

            if (profile.profileId == "athena") {

                for (var variantUpdate in req.body.variantUpdates) {
                    var bFound = false;
                    for (var variant in profile.items[req.body.itemToSlot].attributes.variants) {
                        if (req.body.variantUpdates[variantUpdate].channel == profile.items[req.body.itemToSlot].attributes.variants[variant].channel) {
                            profile.items[req.body.itemToSlot].attributes.variants[variant].active = req.body.variantUpdates[variantUpdate].active;

                            bFound = true;
                            break;
                        }
                    }
                    if (bFound == false) {
                        profile.items[req.body.itemToSlot].attributes.variants.push(req.body.variantUpdates[variantUpdate])
                    }
                }

                profileHandler.changeItemAttribute(req.body.itemToSlot, "variants", profile.items[req.body.itemToSlot].attributes.variants);

                StatChanged = true;
            }

            for (var i in req.body.variantUpdates) {
                new_variants[0].variants.push({
                    "channel": req.body.variantUpdates[i].channel,
                    "active": req.body.variantUpdates[i].active
                })

                profile.items[req.body.lockerItem].attributes.locker_slots_data.slots[req.body.category].activeVariants = new_variants;
            }
        }
    } catch (err) {}

    if (req.body.category && req.body.lockerItem) {

        switch (req.body.category) {
            case "Character":
            case "Backpack":
            case "Pickaxe":
            case "Glider":
            case "SkyDiveContrail":
            case "MusicPack":
            case "LoadingScreen":
                profile.items[req.body.lockerItem].attributes.locker_slots_data.slots[req.body.category].items = [req.body.itemToSlot || ""];
                StatChanged = true;
                break;

            case "Dance":
                var indexwithinslot = req.body.slotIndex || 0;

                if (Math.sign(indexwithinslot) == 1 || Math.sign(indexwithinslot) == 0) {
                    profile.items[req.body.lockerItem].attributes.locker_slots_data.slots.Dance.items[indexwithinslot] = req.body.itemToSlot || "";
                }

                StatChanged = true;
                break;

            case "ItemWrap":
                var indexwithinslot = req.body.slotIndex || 0;

                switch (Math.sign(indexwithinslot)) {

                    case 0:
                        profile.items[req.body.lockerItem].attributes.locker_slots_data.slots.ItemWrap.items[indexwithinslot] = req.body.itemToSlot || "";
                        break;

                    case 1:
                        profile.items[req.body.lockerItem].attributes.locker_slots_data.slots.ItemWrap.items[indexwithinslot] = req.body.itemToSlot || "";
                        break;

                    case -1:
                        for (var i = 0; i < 7; i++) {
                            profile.items[req.body.lockerItem].attributes.locker_slots_data.slots.ItemWrap.items[i] = req.body.itemToSlot || "";
                        }
                        break;

                }

                StatChanged = true;
                break;

        }

    }

    if (StatChanged == true) {
        profileHandler.changeItemAttribute(req.body.lockerItem, "locker_slots_data", profile.items[req.body.lockerItem].attributes.locker_slots_data);

        profileHandler.saveProfile(`./profiles/${req.query.profileId || "athena"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
