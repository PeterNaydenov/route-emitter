import e from "@peter.naydenov/notice";
import { UrlPattern as t } from "@peter.naydenov/url-pattern";
import n from "ask-for-promise";
// src/historyController.js
function r() {
	let e = null, t = null;
	return {
		write: function({ state: e, title: t, url: n }, r) {
			r ? window.history.pushState(e, "", n) : window.history.replaceState(e, "", n), document.title = typeof t == "function" ? t(e.data) : t;
		},
		read: function() {
			return window.location.pathname;
		},
		back: function(t = 1) {
			return e = n().timeout(1500, "expire"), window.history.go(-t), e.onComplete((t) => {
				t === "expire" && (e = null);
			}), e.promise;
		},
		go: function(t = 1) {
			return e = n().timeout(1500, "expire"), window.history.go(t), e.onComplete((t) => {
				t === "expire" && (e = null);
			}), e.promise;
		},
		listen: function(r) {
			t = function(t) {
				let { PGID: i, url: a, data: o } = t.state;
				e ||= n(), r(e, {
					addressName: i,
					data: o,
					url: a
				}), e = null;
			}, window.addEventListener("popstate", t);
		},
		destroy: function() {
			t && window.removeEventListener("popstate", t);
		}
	};
}
// src/methods/listActiveAddresses.js
function i(e, t) {
	return function() {
		return t.rt.map((e) => e.name);
	};
}
// src/methods/index.js
var a = {
	_historyActions: 
	// src/methods/_historyActions.js
	function(e, t) {
		return function(n, { addressName: r, data: i, url: a }) {
			let { eBus: o, API: s } = e, c = t.lastLocation;
			s.navigate(r, i, !0), c === a ? o.emit("_RELOAD", r, i, a) : o.emit("_CHANGE", r, i, a), n.done(r, i);
		};
	},
	_locationChange: 
	// src/methods/_locationChange.js
	function(e, t) {
		return function() {
			let { eBus: n, history: r, API: i } = e, a = !1, o = !1, s = sessionStorage.getItem(t.SSName), c = r.read();
			if (s && s === c && (a = !0), t.rt.every(({ name: e, pattern: s, title: l, redirect: u, data: d = {} }) => {
				let f = s.match(c);
				return f ? u ? (i.navigate(u, d, !0), o = !0, !1) : (sessionStorage.setItem(t.SSName, c), t.lastLocation = c, t.lastAddress = e, r.write({
					state: {
						PGID: e,
						url: c,
						data: f
					},
					url: c,
					title: l
				}, !0), a ? n.emit("_RELOAD", e, f, c) : n.emit("_CHANGE", e, f, c), !1) : !0;
			})) {
				if (o) return;
				n.emit("_ERROR", {
					code: 404,
					message: `There is no defined address for path "${c}".`
				});
			} else t.lastRoute = c;
		};
	},
	_setAddressRecord: 
	// src/methods/_setAddressRecord.js
	function(e, t) {
		return function({ name: n, path: r, title: i, inHistory: a, redirect: o, data: s }) {
			if (n == null || r == null) return null;
			i ??= t.appName, a ??= !1;
			let { UrlPattern: c } = e, l = new c(r);
			return {
				name: n,
				path: r,
				title: i,
				inHistory: a,
				pattern: l,
				redirect: o,
				data: s
			};
		};
	},
	createURL: 
	// src/methods/createURL.js
	function(e, t) {
		return function(e, n = {}) {
			let { routes: r } = t;
			if (!r[e]) return console.error(`Address "${e}" is not registered`), null;
			let { pattern: i } = r[e];
			try {
				return i.stringify(n);
			} catch {
				return console.error(`Data provided for address "${e}" is not correct.`), null;
			}
		};
	},
	getCurrentAddress: 
	// src/methods/getCurrentAddress.js
	function(e, t) {
		return function() {
			let { lastAddress: e, lastLocation: n, routes: r } = t, i = e ? r[e] : null;
			return i ? [e, i.pattern.match(n)] : [e, null];
		};
	},
	destroy: 
	// src/methods/destroy.js
	function(e, t) {
		return function() {
			let { eBus: n, history: r, dead: i } = e;
			t.isActive = !1, n.off(), r.destroy(), sessionStorage.removeItem(t.SSName), e.API = {
				on: i,
				navigate: i,
				destroy: i
			};
		};
	},
	listActiveAddresses: i,
	listAciveAddresses: i,
	listActiveRoutes: 
	// src/methods/listActiveRoutes.js
	function(e, t) {
		return function() {
			let { rt: e } = t;
			return e.map((e) => `${e.name} ---> ${e.path}`);
		};
	},
	navigate: 
	// src/methods/navigate.js
	function(e, t) {
		let { history: n, eBus: r } = e;
		return function e(i, a = {}, o = !1) {
			if (!t.isActive) {
				console.error("Router is not active. Use router.run() to activate it.");
				return;
			}
			let { lastAddress: s, lastLocation: c, routes: l } = t;
			if (!l[i]) {
				console.error(`Address "${i}" is not registered`), r.emit("_ERROR", {
					code: 404,
					message: `Address "${i}" is not registered`
				});
				return;
			}
			let u = !1, { pattern: d, title: f, redirect: p, data: m } = l[i];
			if (p) e(p, m);
			else {
				l[s] && (u = l[s].inHistory);
				try {
					let e = d.stringify(a);
					if (e === c) return;
					t.lastLocation = e, sessionStorage.setItem(t.SSName, e), t.lastAddress = i, o && (u = !1), n.write({
						state: {
							PGID: i,
							url: e,
							data: a
						},
						url: e,
						title: f
					}, u);
				} catch (e) {
					r.emit("_ERROR", {
						code: 400,
						message: `Data provided for address "${i}" is not correct. ${e}`
					});
				}
			}
		};
	},
	removeAddresses: 
	// src/methods/removeAddresses.js
	function(e, t) {
		return function(n) {
			let { rt: r } = t;
			return t.rt = r.reduce((e, r) => {
				let { name: i } = r;
				return n.includes(i) ? (delete t.routes[i], e) : (e.push(r), e);
			}, []), e.API;
		};
	},
	run: 
	// src/methods/run.js
	function(e, t) {
		return function() {
			let { inAPI: n, history: r } = e;
			t.isActive = !0, r.listen(n._historyActions), n._locationChange();
		};
	},
	setAddresses: 
	// src/methods/setAddresses.js
	function(e, t) {
		return function(n, r = []) {
			let { _setAddressRecord: i } = e.inAPI;
			return n.forEach((e) => {
				let n = i(e);
				if (!n || r.includes(n.name)) return;
				let a = n.name;
				t.rt.push(n), t.routes[a] = n;
			}), e.API;
		};
	}
};
// src/main.js
function o(n) {
	let i = e(), o = r(), { appName: s, sessionStorageKey: c } = n || {}, l = {
		lastLocation: "",
		lastAddress: null,
		SSName: "_routeEmmiterLastLocation",
		appName: "App Name",
		rt: [],
		routes: {},
		isActive: !1
	}, u = {
		UrlPattern: t,
		eBus: i,
		history: o,
		dead: () => console.error("Router was destroyed")
	}, d = {}, f = {};
	return s && typeof s == "string" && (l.appName = s), c && typeof c == "string" && (l.SSName = c), Object.entries(a).forEach(([e, t]) => {
		e.startsWith("_") ? f[e] = t(u, l) : d[e] = t(u, l);
	}), u.inAPI = f, u.API = {
		onChange: (e) => (i.on("_CHANGE", e), u.API),
		onError: (e) => (i.on("_ERROR", e), u.API),
		onReload: (e) => (i.on("_RELOAD", e), u.API),
		back: (e) => o.back(e),
		forward: (e) => o.go(e),
		...d
	}, u.API;
}
export { o as default };
