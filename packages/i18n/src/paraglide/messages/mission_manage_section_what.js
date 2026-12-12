/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Mission_Manage_Section_WhatInputs */

const en_mission_manage_section_what = /** @type {(inputs: Mission_Manage_Section_WhatInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`What`)
};

const pt_mission_manage_section_what = /** @type {(inputs: Mission_Manage_Section_WhatInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O quê`)
};

/**
* | output |
* | --- |
* | "What" |
*
* @param {Mission_Manage_Section_WhatInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const mission_manage_section_what = /** @type {((inputs?: Mission_Manage_Section_WhatInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Mission_Manage_Section_WhatInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_mission_manage_section_what(inputs)
	return en_mission_manage_section_what(inputs)
});
export { mission_manage_section_what as "mission.manage.section.what" }