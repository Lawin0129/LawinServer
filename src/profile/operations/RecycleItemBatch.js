const functions = require("../../utils/functions");
const Profile = require("../wrappers/profile");

// Recycle items STW
module.exports = async (req, profile) => {
    const memory = functions.GetVersionInfo(req);

    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    let collectionBookProfileHandlers = {};
    var MultiUpdate = [];
    var Notifications = [];
    var StatChanged = false;
    var ItemExists = false;

    if (req.body.targetItemIds) {
        for (var i in req.body.targetItemIds) {
            let id = req.body.targetItemIds[i];

            if (memory.season > 11 || memory.build == 11.30 || memory.build == 11.31 || memory.build == 11.40 || memory.build == 11.50) {
                var collection_book_profile = require("./../../../profiles/collection_book_people0.json");
                collection_book_profile.profileId = "collection_book_people0";

                if (profile.items[id].templateId.toLowerCase().startsWith("schematic:")) {
                    collection_book_profile = require("./../../../profiles/collection_book_schematics0.json");
                    collection_book_profile.profileId = "collection_book_schematics0";
                }

                let collectionBookId = collection_book_profile.profileId;

                if (!collectionBookProfileHandlers[collectionBookId]) {
                    collectionBookProfileHandlers[collectionBookId] = new Profile(collection_book_profile);
                }

                let collectionBookProfileHandler = collectionBookProfileHandlers[collectionBookId];

                for (var key in collection_book_profile.items) {
                    const Template1 = profile.items[id].templateId;
                    const Template2 = collection_book_profile.items[key].templateId;
                    if (Template1.substring(0, Template1.length - 4).toLowerCase() == Template2.substring(0, Template2.length - 4).toLowerCase()) {
                        if (Template1.toLowerCase().startsWith("worker:") && Template2.toLowerCase().startsWith("worker:")) {
                            if (profile.items[id].attributes.hasOwnProperty("personality") && collection_book_profile.items[key].attributes.hasOwnProperty("personality")) {
                                const Personality1 = profile.items[id].attributes.personality;
                                const Personality2 = collection_book_profile.items[key].attributes.personality;

                                if (Personality1.toLowerCase() == Personality2.toLowerCase()) {
                                    if (profile.items[id].attributes.level > collection_book_profile.items[key].attributes.level) {
                                        collectionBookProfileHandler.removeItem(key);

                                        ItemExists = false;
                                    } else {
                                        ItemExists = true;
                                    }
                                }
                            }
                        } else {
                            if (profile.items[id].attributes.level > collection_book_profile.items[key].attributes.level) {
                                collectionBookProfileHandler.removeItem(key);

                                ItemExists = false;
                            } else {
                                ItemExists = true;
                            }
                        }
                    }
                }

                if (ItemExists == false) {
                    let slottedItemID = collectionBookProfileHandler.addItem(profile.items[id], id).newItemId;

                    Notifications.push({
                        "type": "slotItemResult",
                        "primary": true,
                        "slottedItemId": slottedItemID
                    });
                }

                profileHandler.removeItem(id);
            } else {
                profileHandler.removeItem(id);
            }
        }

        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "campaign"}.json`);

        for (let collectionBookId of Object.keys(collectionBookProfileHandlers)) {
            let collectionBookProfileHandler = collectionBookProfileHandlers[collectionBookId];

            collectionBookProfileHandler.saveProfile(`./profiles/${collectionBookId}.json`);

            MultiUpdate.push({
                "profileRevision": collectionBookProfileHandler.profile.rvn || 0,
                "profileId": collectionBookId,
                "profileChangesBaseRevision": collectionBookProfileHandler.baseRvn,
                "profileChanges": collectionBookProfileHandler.profileChanges,
                "profileCommandRevision": collectionBookProfileHandler.profile.commandRevision || 0,
            });
        }
    }

    return {
        profileChanges: profileHandler.profileChanges,
        notifications: Notifications,
        multiUpdate: MultiUpdate
    };
};
