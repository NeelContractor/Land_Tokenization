/**
 * Program IDL in camelCase format in order to be used in JS/TS.
 *
 * Note that this is only a type helper and is not the actual IDL. The original
 * IDL can be found at `target/idl/land_tokenization.json`.
 */
export type LandTokenization = {
  "address": "eRBNT7BYtUy7XECVr3QZ1CfDR8YvEUTb7TA8XdDBK8u",
  "metadata": {
    "name": "landTokenization",
    "version": "0.1.0",
    "spec": "0.1.0",
    "description": "Created with Anchor"
  },
  "instructions": [
    {
      "name": "deactivateLand",
      "discriminator": [
        141,
        85,
        138,
        172,
        32,
        195,
        53,
        178
      ],
      "accounts": [
        {
          "name": "landToken",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  108,
                  97,
                  110,
                  100,
                  95,
                  116,
                  111,
                  107,
                  101,
                  110
                ]
              },
              {
                "kind": "arg",
                "path": "landId"
              }
            ]
          }
        },
        {
          "name": "owner",
          "signer": true
        }
      ],
      "args": [
        {
          "name": "landId",
          "type": "u64"
        }
      ]
    },
    {
      "name": "initializeLandRegistry",
      "discriminator": [
        209,
        13,
        49,
        91,
        57,
        123,
        59,
        133
      ],
      "accounts": [
        {
          "name": "authority",
          "writable": true,
          "signer": true
        },
        {
          "name": "landRegistry",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  108,
                  97,
                  110,
                  100,
                  95,
                  114,
                  101,
                  103,
                  105,
                  115,
                  116,
                  114,
                  121
                ]
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "tokenizeLand",
      "discriminator": [
        60,
        33,
        58,
        247,
        155,
        248,
        116,
        49
      ],
      "accounts": [
        {
          "name": "landRegistry",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  108,
                  97,
                  110,
                  100,
                  95,
                  114,
                  101,
                  103,
                  105,
                  115,
                  116,
                  114,
                  121
                ]
              }
            ]
          }
        },
        {
          "name": "landToken",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  108,
                  97,
                  110,
                  100,
                  95,
                  116,
                  111,
                  107,
                  101,
                  110
                ]
              },
              {
                "kind": "arg",
                "path": "landId"
              }
            ]
          }
        },
        {
          "name": "mint",
          "writable": true,
          "signer": true
        },
        {
          "name": "tokenAccount",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "account",
                "path": "owner"
              },
              {
                "kind": "const",
                "value": [
                  6,
                  221,
                  246,
                  225,
                  215,
                  101,
                  161,
                  147,
                  217,
                  203,
                  225,
                  70,
                  206,
                  235,
                  121,
                  172,
                  28,
                  180,
                  133,
                  237,
                  95,
                  91,
                  55,
                  145,
                  58,
                  140,
                  245,
                  133,
                  126,
                  255,
                  0,
                  169
                ]
              },
              {
                "kind": "account",
                "path": "mint"
              }
            ],
            "program": {
              "kind": "const",
              "value": [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89
              ]
            }
          }
        },
        {
          "name": "metadata",
          "writable": true
        },
        {
          "name": "payer",
          "writable": true,
          "signer": true
        },
        {
          "name": "owner",
          "writable": true
        },
        {
          "name": "rent",
          "address": "SysvarRent111111111111111111111111111111111"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        },
        {
          "name": "tokenProgram",
          "address": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
        },
        {
          "name": "associatedTokenProgram",
          "address": "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"
        },
        {
          "name": "tokenMetadataProgram",
          "address": "metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s"
        }
      ],
      "args": [
        {
          "name": "landId",
          "type": "u64"
        },
        {
          "name": "coordinates",
          "type": {
            "defined": {
              "name": "landCoordinates"
            }
          }
        },
        {
          "name": "area",
          "type": "u64"
        },
        {
          "name": "landType",
          "type": {
            "defined": {
              "name": "landType"
            }
          }
        },
        {
          "name": "legalDescription",
          "type": "string"
        },
        {
          "name": "valuation",
          "type": "u64"
        },
        {
          "name": "uri",
          "type": "string"
        },
        {
          "name": "name",
          "type": "string"
        },
        {
          "name": "symbol",
          "type": "string"
        }
      ]
    },
    {
      "name": "transferLand",
      "discriminator": [
        83,
        16,
        230,
        202,
        65,
        32,
        41,
        73
      ],
      "accounts": [
        {
          "name": "currentOwner",
          "writable": true,
          "signer": true
        },
        {
          "name": "landToken",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  108,
                  97,
                  110,
                  100,
                  95,
                  116,
                  111,
                  107,
                  101,
                  110
                ]
              },
              {
                "kind": "arg",
                "path": "landId"
              }
            ]
          }
        },
        {
          "name": "mint",
          "writable": true
        },
        {
          "name": "currentOwnerTokenAccount",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "account",
                "path": "currentOwner"
              },
              {
                "kind": "const",
                "value": [
                  6,
                  221,
                  246,
                  225,
                  215,
                  101,
                  161,
                  147,
                  217,
                  203,
                  225,
                  70,
                  206,
                  235,
                  121,
                  172,
                  28,
                  180,
                  133,
                  237,
                  95,
                  91,
                  55,
                  145,
                  58,
                  140,
                  245,
                  133,
                  126,
                  255,
                  0,
                  169
                ]
              },
              {
                "kind": "account",
                "path": "mint"
              }
            ],
            "program": {
              "kind": "const",
              "value": [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89
              ]
            }
          }
        },
        {
          "name": "newOwnerTokenAccount",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "account",
                "path": "newOwner"
              },
              {
                "kind": "const",
                "value": [
                  6,
                  221,
                  246,
                  225,
                  215,
                  101,
                  161,
                  147,
                  217,
                  203,
                  225,
                  70,
                  206,
                  235,
                  121,
                  172,
                  28,
                  180,
                  133,
                  237,
                  95,
                  91,
                  55,
                  145,
                  58,
                  140,
                  245,
                  133,
                  126,
                  255,
                  0,
                  169
                ]
              },
              {
                "kind": "account",
                "path": "mint"
              }
            ],
            "program": {
              "kind": "const",
              "value": [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89
              ]
            }
          }
        },
        {
          "name": "newOwner"
        },
        {
          "name": "tokenProgram",
          "address": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
        },
        {
          "name": "associatedTokenProgram",
          "address": "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "landId",
          "type": "u64"
        }
      ]
    },
    {
      "name": "updateValuation",
      "discriminator": [
        105,
        81,
        196,
        143,
        225,
        180,
        74,
        180
      ],
      "accounts": [
        {
          "name": "authority",
          "signer": true
        },
        {
          "name": "landToken",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  108,
                  97,
                  110,
                  100,
                  95,
                  116,
                  111,
                  107,
                  101,
                  110
                ]
              },
              {
                "kind": "arg",
                "path": "landId"
              }
            ]
          }
        },
        {
          "name": "landRegistry",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  108,
                  97,
                  110,
                  100,
                  95,
                  114,
                  101,
                  103,
                  105,
                  115,
                  116,
                  114,
                  121
                ]
              }
            ]
          }
        }
      ],
      "args": [
        {
          "name": "landId",
          "type": "u64"
        },
        {
          "name": "newValuation",
          "type": "u64"
        }
      ]
    }
  ],
  "accounts": [
    {
      "name": "landRegistry",
      "discriminator": [
        170,
        242,
        125,
        165,
        204,
        80,
        171,
        20
      ]
    },
    {
      "name": "landToken",
      "discriminator": [
        191,
        160,
        68,
        89,
        59,
        251,
        216,
        51
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "unauthorizedOwner",
      "msg": "Unauthorized Owner"
    },
    {
      "code": 6001,
      "name": "unauthorizedAuthority",
      "msg": "Unauthorized Authority"
    },
    {
      "code": 6002,
      "name": "inactiveLandToken",
      "msg": "Land token is not active"
    },
    {
      "code": 6003,
      "name": "invalidArea",
      "msg": "Invalid area value"
    },
    {
      "code": 6004,
      "name": "invalidValuation",
      "msg": "Invalid valuation value"
    },
    {
      "code": 6005,
      "name": "invalidLegalDescription",
      "msg": "Invalid legal description"
    },
    {
      "code": 6006,
      "name": "invalidUri",
      "msg": "Invalid URI"
    }
  ],
  "types": [
    {
      "name": "coordinatePoint",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "lat",
            "type": "f64"
          },
          {
            "name": "lng",
            "type": "f64"
          }
        ]
      }
    },
    {
      "name": "landCoordinates",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "latitude",
            "type": "f64"
          },
          {
            "name": "longitude",
            "type": "f64"
          },
          {
            "name": "boundaryPoints",
            "type": {
              "vec": {
                "defined": {
                  "name": "coordinatePoint"
                }
              }
            }
          }
        ]
      }
    },
    {
      "name": "landRegistry",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "totalLands",
            "type": "u64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "landToken",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "landId",
            "type": "u64"
          },
          {
            "name": "owner",
            "type": "pubkey"
          },
          {
            "name": "mint",
            "type": "pubkey"
          },
          {
            "name": "coordinates",
            "type": {
              "defined": {
                "name": "landCoordinates"
              }
            }
          },
          {
            "name": "area",
            "type": "u64"
          },
          {
            "name": "landType",
            "type": {
              "defined": {
                "name": "landType"
              }
            }
          },
          {
            "name": "legalDescription",
            "type": "string"
          },
          {
            "name": "valuation",
            "type": "u64"
          },
          {
            "name": "isActive",
            "type": "bool"
          },
          {
            "name": "createdAt",
            "type": "i64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "landType",
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "residential"
          },
          {
            "name": "commercial"
          },
          {
            "name": "industrial"
          },
          {
            "name": "agricultural"
          },
          {
            "name": "forest"
          },
          {
            "name": "water"
          },
          {
            "name": "other"
          }
        ]
      }
    }
  ]
};
