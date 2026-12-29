const clientId = "web";
const redirectUri = location.origin + "/";
const $ = (id) => document.getElementById(id);

const base64Url = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
const random = () => base64Url(crypto.getRandomValues(new Uint8Array(32)));

// #region start
async function start() {
  const verifier = random();
  const state = random();
  sessionStorage.setItem("verifier", verifier);
  sessionStorage.setItem("state", state);
  const challenge = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  location.href =
    "/oauth2/authorize?" +
    new URLSearchParams({
      response_type: "code",
      client_id: clientId,
      redirect_uri: redirectUri,
      scope: "openid",
      state,
      code_challenge: base64Url(challenge),
      code_challenge_method: "S256",
    });
}
// #endregion start

// #region finish
async function finish(code, state) {
  if (state !== sessionStorage.getItem("state")) {
    throw new Error("state does not match");
  }
  const response = await fetch("/oauth2/token", {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: clientId,
      redirect_uri: redirectUri,
      code,
      code_verifier: sessionStorage.getItem("verifier"),
    }),
  });
  if (!response.ok) {
    throw new Error("Could not exchange the code for a token: " + response.status);
  }
  return (await response.json()).access_token;
}
// #endregion finish

function show(token) {
  const claims = token.split(".")[1].replaceAll("-", "+").replaceAll("_", "/");
  $("token").textContent = token;
  $("claims").textContent = JSON.stringify(JSON.parse(atob(claims)), null, 2);
  $("result").hidden = false;
  $("copy").hidden = false;
  $("copy").onclick = () => navigator.clipboard.writeText(token);
}

$("login").onclick = start;
const params = new URLSearchParams(location.search);
if (params.has("code")) {
  history.replaceState(null, "", "/");
  finish(params.get("code"), params.get("state"))
    .then(show)
    .catch((error) => ($("error").textContent = error.message));
}
