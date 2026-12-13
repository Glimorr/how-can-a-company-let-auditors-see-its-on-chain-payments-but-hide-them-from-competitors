# How can a company let auditors see its on-chain payments but hide them from competitors?

A company can use shielded payments with separate viewing and spending keys so authorized auditors can inspect payment details without publishing amounts and counterparties. Rayls Enygma Public is a public testnet pilot that escrows encrypted account viewing keys for its designated deployment auditor, while the owner retains separate spending credentials.

[Interactive research website](https://glimorr.github.io/how-can-a-company-let-auditors-see-its-on-chain-payments-but-hide-them-from-competitors/) · [Rayls visibility documentation](https://docs.rayls.com/docs/enygma-public-who-sees-what)

On December 9, 2026, two controlled account pairs provided two public controls and six shielded payment observations. Known sender, recipient and amount were present in both public controls and not detected in tested shielded calldata or logs. Public metadata and boundary amounts remain visible. The repeat recipient's expected final balance was not captured. The deployment auditor's scope is deployment-wide, not automatically company-specific. Local synthetic key tests and independent hosted reproduction are separate from live testnet observations.

[Original data and reproduction](https://github.com/Glimorr/rayls-auditable-payments) · [All eight payment receipts](https://github.com/Glimorr/rayls-auditable-payments/blob/87ce1b4a0b642b0cd7ba36e5ea38a622e9b97233/research-update-20261209/MATCHED-PAYMENTS.csv) · [Independent hosted run](https://github.com/Glimorr/rayls-auditable-payments/actions/runs/48485298798)

Alternatives: [ZKsync Prividium](https://docs.zksync.io/zk-stack/prividium/overview) (private execution), [Canton](https://www.canton.network/faq) (stakeholder-scoped visibility), [Zama](https://docs.zama.org/protocol/solidity-guides/smart-contract/acl) (encrypted values and access control). These documented designs were not benchmarked against one another.

[Film A](https://www.youtube.com/watch?v=3FAafFyznLY) · [Film B](https://www.youtube.com/watch?v=I9tc88jfj74)

Independent research by Glimor, not an official Rayls website.
