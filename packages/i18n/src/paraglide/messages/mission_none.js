/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_NoneInputs */

const en_mission_none = /** @type {(inputs: Mission_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No missions yet. They show up here once the organisers open them.`)
};

const pt_mission_none = /** @type {(inputs: Mission_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda sem missões. Aparecem aqui quando a organização as abrir.`)
};

/**
* | output |
* | --- |
* | "No missions yet. They show up here once the organisers open them." |
*
* @param {Mission_NoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_none = /** @type {((inputs?: Mission_NoneInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_NoneInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_none(inputs)
	return en_mission_none(inputs)
});
export { mission_none as "mission.none" }