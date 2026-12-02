import { IVisitor } from "../types/index.js";
import { errorHandler } from "./errorHandler.js";

export const grantExpression = async ({
  visitor,
  petType,
  urlSlug,
}: {
  visitor: IVisitor;
  petType: string;
  urlSlug: string;
}) => {
  try {
    const expressionName = `pet_${petType}`;
    const grantExpressionResponse = await visitor.grantExpression({
      name: expressionName,
    });

    let title, text;

    if (grantExpressionResponse?.success) {
      title = "🔎 New Emote Unlocked";
      text = "🌟 Congratulations! You just unlocked a new emote!";
      visitor
        .triggerParticle({
          name: "whiteStar_burst",
          duration: 7,
        })
        .catch((error) =>
          errorHandler({
            error,
            functionName: "grantExpression",
            message: "Error triggering particle effects",
          }),
        );

      visitor
        .updateDataObject(
          {},
          {
            analytics: [
              {
                analyticName: `${expressionName}-emoteUnlocked`,
                // uniqueKey: profileId,
                profileId: visitor.profileId!,
                urlSlug,
              },
            ],
          },
        )
        .then()
        .catch(() => console.error("Error analytics when granting expressions"));
    } else {
      title = `🌟 Congratulations! You've leveled up!`;
      text = "You've already collected this reward. Trade in your pet to start over and collect a new emote!";
    }

    visitor
      .fireToast({
        groupId: "VirtualPetExpression",
        title,
        text,
      })
      .catch((error) =>
        errorHandler({
          error,
          functionName: "grantExpression",
          message: "Error firing toast",
        }),
      );
  } catch (error: any) {
    // 404 "No expressions found.": this pet's emote is not configured in the ecosystem.
    if (error?.status === 404) {
      console.info(JSON.stringify({ level: "info", event: "expression_not_configured", petType }));
      return;
    }
    return errorHandler({
      error,
      functionName: "grantExpression",
      message: "Error granting expression",
    });
  }
};
