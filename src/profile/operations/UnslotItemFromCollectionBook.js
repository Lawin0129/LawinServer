const Profile = require("../wrappers/profile");

// Unslot item from collection book STW
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var MultiUpdate = [];
    var Notifications = [];
    var StatChanged = false;

    var collection_book_profile = require("./../../../profiles/collection_book_people0.json");

    if (req.body.templateId.toLowerCase().startsWith("schematic:")) {
        collection_book_profile = require("./../../../profiles/collection_book_schematics0.json");
    }

    const collectionBookProfileHandler = new Profile(collection_book_profile);

    MultiUpdate.push({
        "profileRevision": collection_book_profile.rvn || 0,
        "profileId": collection_book_profile.profileId || "collection_book_people0",
        "profileChangesBaseRevision": collection_book_profile.rvn || 0,
        "profileChanges": [],
        "profileCommandRevision": collection_book_profile.commandRevision || 0,
    })

    if (req.body.itemId) {
        profileHandler.addItem(collection_book_profile.items[req.body.itemId]);
        collectionBookProfileHandler.removeItem(req.body.itemId);

        StatChanged = true;
    }

    if (StatChanged == true) {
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
