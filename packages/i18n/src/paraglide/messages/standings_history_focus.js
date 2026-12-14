/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ team: NonNullable<unknown>, day: NonNullable<unknown> }} Standings_History_FocusInputs */

const en_standings_history_focus = /** @type {(inputs: Standings_History_FocusInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.team}, ${i?.day}`)
};

const pt_standings_history_focus = /** @type {(inputs: Standings_History_FocusInputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.team}, ${i?.day}`)
};

/**
* | output |
* | --- |
* | "{team}, {day}" |
*
* @param {Standings_History_FocusInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_history_focus = /** @type {((inputs: Standings_History_FocusInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_History_FocusInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_history_focus(inputs)
	return en_standings_history_focus(inputs)
});
export { standings_history_focus as "standings.history.focus" }