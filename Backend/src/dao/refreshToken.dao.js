import RefreshToken from "../models/refreshToken.model.js";

export const createRefreshToken = async ({ userId, tokenHash, familyId, expiresAt }) => {
  return RefreshToken.create({
    userId,
    tokenHash,
    familyId,
    expiresAt,
  });
};

export const findRefreshTokenByHash = async (tokenHash) => {
  return RefreshToken.findOne({ tokenHash });
};

export const rotateRefreshToken = async ({
  tokenHash,
  replacedByTokenHash,
  revokedAt = new Date(),
  now = revokedAt,
}) => {
  return RefreshToken.findOneAndUpdate(
    {
      tokenHash,
      revokedAt: null,
      expiresAt: { $gt: now },
    },
    { $set: { revokedAt, replacedByTokenHash } },
    { returnDocument: "after" },
  );
};

export const restoreRotatedRefreshToken = async ({
  tokenHash,
  revokedAt,
  replacedByTokenHash,
}) => {
  return RefreshToken.findOneAndUpdate(
    { tokenHash, revokedAt, replacedByTokenHash },
    { $set: { revokedAt: null, replacedByTokenHash: null } },
    { returnDocument: "after" },
  );
};

export const revokeRefreshTokenFamily = async (familyId, revokedAt = new Date()) => {
  return RefreshToken.updateMany(
    { familyId, revokedAt: null },
    { $set: { revokedAt } },
  );
};
