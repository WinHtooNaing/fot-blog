function splitRegions(value: string) {
  return value
    .split(",")
    .map((region) => region.trim())
    .filter(Boolean);
}

function isApiKey(value: string) {
  return value.startsWith("sk_");
}

export function getUploadThingToken() {
  const configuredToken = process.env.UPLOADTHING_TOKEN;

  if (configuredToken && !isApiKey(configuredToken)) {
    return configuredToken;
  }

  const apiKey = process.env.UPLOADTHING_SECRET ?? configuredToken;
  const appId = process.env.UPLOADTHING_APP_ID;
  const regionsValue = process.env.UPLOADTHING_REGION ?? process.env.UPLOADTHING_REGIONS;
  const regions = regionsValue ? splitRegions(regionsValue) : [];

  if (apiKey && appId && regions.length > 0) {
    return Buffer.from(
      JSON.stringify({
        apiKey,
        appId,
        regions,
      }),
      "utf8",
    ).toString("base64");
  }

  throw new Error(
    "UploadThing is not configured. Set UPLOADTHING_TOKEN or provide UPLOADTHING_SECRET, UPLOADTHING_APP_ID, and UPLOADTHING_REGION.",
  );
}
