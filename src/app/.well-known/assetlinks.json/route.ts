/**
 * Digital Asset Links dla aplikacji Android (TWA). Pozwala otwierać stronę w aplikacji bez paska adresu.
 * Ustaw ANDROID_PACKAGE_NAME i ANDROID_SHA256_FINGERPRINTS (po przecinku) po zbudowaniu aplikacji. Patrz docs/native-app.md.
 */
export function GET() {
  const pkg = process.env.ANDROID_PACKAGE_NAME;
  const prints = (process.env.ANDROID_SHA256_FINGERPRINTS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const body =
    pkg && prints.length
      ? [
          {
            relation: ["delegate_permission/common.handle_all_urls"],
            target: { namespace: "android_app", package_name: pkg, sha256_cert_fingerprints: prints },
          },
        ]
      : [];
  return Response.json(body);
}
