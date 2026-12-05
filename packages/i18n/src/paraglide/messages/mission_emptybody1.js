/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Emptybody1Inputs */

const en_mission_emptybody1 = /** @type {(inputs: Mission_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missions show up here once the organisers open them.`)
};

const pt_mission_emptybody1 = /** @type {(inputs: Mission_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As missões aparecem aqui quando a organização as abrir.`)
};

/**
* | output |
* | --- |
* | "Missions show up here once the organisers open them." |
*
* @param {Mission_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_emptybody1 = /** @type {((inputs?: Mission_Emptybody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Emptybody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_emptybody1(inputs)
	return en_mission_emptybody1(inputs)
});
export { mission_emptybody1 as "mission.emptyBody" }