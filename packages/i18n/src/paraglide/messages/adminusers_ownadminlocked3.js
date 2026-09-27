/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Adminusers_Ownadminlocked3Inputs */

const en_adminusers_ownadminlocked3 = /** @type {(inputs: Adminusers_Ownadminlocked3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`You can't remove your own Admin role.`)
};

const pt_adminusers_ownadminlocked3 = /** @type {(inputs: Adminusers_Ownadminlocked3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Não podes remover a tua própria função de Administrador.`)
};

/**
* | output |
* | --- |
* | "You can't remove your own Admin role." |
*
* @param {Adminusers_Ownadminlocked3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const adminusers_ownadminlocked3 = /** @type {((inputs?: Adminusers_Ownadminlocked3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Adminusers_Ownadminlocked3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_adminusers_ownadminlocked3(inputs)
	return en_adminusers_ownadminlocked3(inputs)
});
export { adminusers_ownadminlocked3 as "adminUsers.ownAdminLocked" }