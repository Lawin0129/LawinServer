const Profile = require("../wrappers/profile");

// Slot item in collection book STW
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var MultiUpdate = [];
    var Notifications = [];
    var StatChanged = false;

    var collection_book_profile = require("./../../../profiles/collection_book_people0.json");

    if (profile.items[req.body.itemId].templateId.toLowerCase().startsWith("schematic:")) {
        collection_book_profile = require("./../../../profiles/collection_book_schematics0.json");
    }

    const collectionBookProfileHandler = new Profile(collection_book_profile);
    let slottedItemID;

    if (req.body.itemId) {
        MultiUpdate.push({
            "profileRevision": collection_book_profile.rvn || 0,
            "profileId": collection_book_profile.profileId || "collection_book_people0",
            "profileChangesBaseRevision": collection_book_profile.rvn || 0,
            "profileChanges": [],
            "profileCommandRevision": collection_book_profile.commandRevision || 0,
        })

        for (var key in collection_book_profile.items) {
            const Template1 = profile.items[req.body.itemId].templateId;
            const Template2 = collection_book_profile.items[key].templateId;
            if (Template1.substring(0, Template1.length-4).toLowerCase() == Template2.substring(0, Template2.length-4).toLowerCase()) {
                if (Template1.toLowerCase().startsWith("worker:") && Template2.toLowerCase().startsWith("worker:")) {
                    if (profile.items[req.body.itemId].attributes.hasOwnProperty("personality") && collection_book_profile.items[key].attributes.hasOwnProperty("personality")) {
                        const Personality1 = profile.items[req.body.itemId].attributes.personality;
                        const Personality2 = collection_book_profile.items[key].attributes.personality;

                        if (Personality1.toLowerCase() == Personality2.toLowerCase()) {
                            collectionBookProfileHandler.removeItem(key);
                        }
                    }
                } else {
                    collectionBookProfileHandler.removeItem(key);
                }
            }
        }

        slottedItemID = collectionBookProfileHandler.addItem(profile.items[req.body.itemId], req.body.itemId).newItemId;

        profileHandler.removeItem(req.body.itemId);

        StatChanged = true;
    }

    if (StatChanged == true) {
        Notifications.push({
            "type": "slotItemResult",
            "primary": true,
            "slottedItemId": slottedItemID
        })

        profileHandler.saveProfile(`./profiles/${req.query.profileId || "campaign"}.json`);
        collectionBookProfileHandler.saveProfile(`./profiles/${collection_book_profile.profileId || "collection_book_people0"}.json`);

        MultiUpdate[0].profileChanges = collectionBookProfileHandler.profileChanges;
        MultiUpdate[0].profileRevision = collection_book_profile.rvn || 0;
        MultiUpdate[0].profileCommandRevision = collection_book_profile.commandRevision || 0;
    }

    return {
        profileChanges: profileHandler.profileChanges,
        notifications: Notifications,
        multiUpdate: MultiUpdate
    };
};
