"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path = __importStar(require("path"));
require("dotenv").config({ path: path.resolve(__dirname, "../.env"), quiet: true });
const spinal_core_connectorjs_type_1 = require("spinal-core-connectorjs_type");
const config_1 = __importDefault(require("./config"));
const Functions_1 = require("./utilities/Functions");
const spinal_model_snmp_1 = require("spinal-model-snmp");
const spinal_connector_service_1 = require("spinal-connector-service");
const pm2Management_1 = require("./utilities/pm2Management");
//////////////////////////////////////////////////
const { protocol, host, port, userId, password, path: organFolderPath, name: organName } = config_1.default;
const url = `${protocol}://${userId}:${password}@${host}:${port}/`;
const connect = spinal_core_connectorjs_type_1.spinalCore.connect(url);
const spinalConnectorService = spinal_connector_service_1.SpinalConnectorService.getInstance();
const connectorInfo = {
    name: organName,
    type: spinal_model_snmp_1.SpinalOrganSNMP.TYPE,
    path: path.normalize(`${organFolderPath}/${organName}.conf`),
    model: new spinal_model_snmp_1.SpinalOrganSNMP(organName)
};
spinalConnectorService.initialize(connect, connectorInfo).then(async ({ alreadyExists, node }) => {
    // Bind the restart function to PM2 events
    const pm2Management = pm2Management_1.PM2Management.getInstance();
    const pm2Instance = await pm2Management.getPm2InstanceByName(organName);
    const pm2_id = pm2Instance ? pm2Instance.pm_id : null;
    if (pm2_id !== null)
        node.restart.bind(() => pm2Management.restartProcessById(pm2_id));
    // end of restart function to bind
    const message = alreadyExists ? "organ found !" : "organ not found, creating new organ !";
    console.log(message);
    (0, Functions_1.bindModels)(node);
}).catch((error) => {
    console.error(error);
});
//# sourceMappingURL=index.js.map