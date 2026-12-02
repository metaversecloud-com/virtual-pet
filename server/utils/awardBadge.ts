import { Credentials } from "../types";
import { getCachedInventoryItems, standardizeError } from "./index.js";

export const awardBadge = async ({
  credentials,
  visitor,
  visitorInventory,
  badgeName,
}: {
  credentials: Credentials;
  visitor: any;
  visitorInventory: any;
  badgeName: string;
}) => {
  try {
    if (visitorInventory.badges[badgeName]) return { success: true };

    const inventoryItems = await getCachedInventoryItems({ credentials });

    const inventoryItem = inventoryItems?.find((item) => item.name === badgeName);
    if (!inventoryItem) {
      // Not every ecosystem has every badge configured: skip it instead of failing.
      console.info(JSON.stringify({ level: "info", event: "badge_not_configured", badgeName }));
      return { success: false };
    }

    await visitor.grantInventoryItem(inventoryItem, 1);

    await visitor
      .fireToast({
        title: "Badge Awarded",
        text: `You have earned the ${badgeName} badge!`,
      })
      .catch(() => console.error(`Failed to fire toast after awarding the ${badgeName} badge.`));

    return { success: true };
  } catch (error: any) {
    throw standardizeError(error);
  }
};
