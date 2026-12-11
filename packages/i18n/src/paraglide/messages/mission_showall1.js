/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Showall1Inputs */

const en_mission_showall1 = /** @type {(inputs: Mission_Showall1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Show all missions`)
};

const pt_mission_showall1 = /** @type {(inputs: Mission_Showall1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mostrar todas as missões`)
};

/**
* | output |
* | --- |
* | "Show all missions" |
*
* @param {Mission_Showall1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_showall1 = /** @type {((inputs?: Mission_Showall1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Showall1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_showall1(inputs)
	return en_mission_showall1(inputs)
});
export { mission_showall1 as "mission.showAll" }