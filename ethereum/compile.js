const path = require("path");
const solc = require("solc");
const fs = require("fs-extra");

const buildPath = path.resolve(__dirname, "build");
fs.removeSync(buildPath);

const campaignPath = path.resolve(__dirname, "contracts", "Campaign.sol");
const source = fs.readFileSync(campaignPath, "utf8");

const input = {
  language: "Solidity",
  sources: {
    "Campaign.sol": {
      content: source,
    },
  },
  settings: {
    evmVersion: "paris",
    outputSelection: {
      "*": {
        "*": ["*"],
      },
    },
  },
};

const compiled = solc.compile(JSON.stringify(input));
const output = typeof compiled === "string" ? JSON.parse(compiled) : compiled;

if (output.errors) {
  console.log(output.errors);
}
fs.ensureDirSync(buildPath);

for (let contractName in output.contracts["Campaign.sol"]) {
  fs.outputFileSync(
    path.resolve(buildPath, contractName + ".json"),
    JSON.stringify(output.contracts["Campaign.sol"][contractName])
  );
}
