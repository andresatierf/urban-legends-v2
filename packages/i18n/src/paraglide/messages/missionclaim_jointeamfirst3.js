/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Jointeamfirst3Inputs */

const en_missionclaim_jointeamfirst3 = /** @type {(inputs: Missionclaim_Jointeamfirst3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Join a team to claim missions.`)
};

const pt_missionclaim_jointeamfirst3 = /** @type {(inputs: Missionclaim_Jointeamfirst3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entra numa equipa para pedir missões.`)
};

/**
* | output |
* | --- |
* | "Join a team to claim missions." |
*
* @param {Missionclaim_Jointeamfirst3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_jointeamfirst3 = /** @type {((inputs?: Missionclaim_Jointeamfirst3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Jointeamfirst3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_jointeamfirst3(inputs)
	return en_missionclaim_jointeamfirst3(inputs)
});
export { missionclaim_jointeamfirst3 as "missionClaim.joinTeamFirst" }