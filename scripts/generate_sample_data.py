"""
Synthetic Dataset Generator for Credit Card Fraud Detection.

Creates realistic transactional data with graph-based fraud patterns.
Fraud is intentionally NOT separated only by transaction amount or V1-V10,
so that GNN, Autoencoder, and tabular models have a meaningful comparison.
"""

import os
import random
import datetime
import numpy as np
import pandas as pd


def set_seed(seed=42):
    random.seed(seed)
    np.random.seed(seed)


def generate_transactions(
    num_transactions=5000,
    fraud_ratio=0.04,
    seed=42
):
    set_seed(seed)

    num_customers = max(100, num_transactions // 30)
    num_merchants = max(30, num_transactions // 80)
    num_devices = max(120, num_transactions // 25)
    num_ips = max(150, num_transactions // 20)

    customers = [
        f"CUST_{i:04d}"
        for i in range(num_customers)
    ]

    merchants = [
        f"MERCH_{i:04d}"
        for i in range(num_merchants)
    ]

    devices = [
        f"DEV_{i:04d}"
        for i in range(num_devices)
    ]

    ips = [
        f"192.168.{i // 255}.{i % 255}"
        for i in range(1, num_ips + 1)
    ]

    locations = [
        "New York",
        "London",
        "Tokyo",
        "Paris",
        "Sydney",
        "Singapore",
        "Toronto",
        "Berlin",
        "San Francisco",
        "Dubai"
    ]

    # ---------------------------------------------------------
    # Customer behavioural profiles
    # ---------------------------------------------------------

    customer_home_loc = {
        c: random.choice(locations)
        for c in customers
    }

    customer_main_dev = {
        c: random.choice(devices)
        for c in customers
    }

    customer_main_ip = {
        c: random.choice(ips)
        for c in customers
    }

    customer_avg_amt = {
        c: float(
            np.random.gamma(
                shape=4.0,
                scale=35.0
            )
        )
        for c in customers
    }

    # ---------------------------------------------------------
    # Entities that will appear more often in fraud
    # ---------------------------------------------------------

    suspicious_merchants = set(
        random.sample(
            merchants,
            max(3, num_merchants // 8)
        )
    )

    suspicious_devices = set(
        random.sample(
            devices,
            max(5, num_devices // 8)
        )
    )

    suspicious_ips = set(
        random.sample(
            ips,
            max(5, num_ips // 8)
        )
    )

    # ---------------------------------------------------------
    # Create coordinated fraud groups.
    #
    # These groups create the graph relationships that the GNN
    # should be able to learn.
    # ---------------------------------------------------------

    fraud_customers = random.sample(
        customers,
        max(15, num_customers // 5)
    )

    fraud_devices = random.sample(
        list(suspicious_devices),
        min(
            len(suspicious_devices),
            max(5, len(fraud_customers) // 2)
        )
    )

    fraud_ips = random.sample(
        list(suspicious_ips),
        min(
            len(suspicious_ips),
            max(5, len(fraud_customers) // 2)
        )
    )

    base_time = datetime.datetime(
        2026,
        9,
        1,
        0,
        0,
        0
    )

    records = []

    num_fraud = int(
        num_transactions * fraud_ratio
    )

    num_legit = (
        num_transactions - num_fraud
    )

    fraud_flags = (
        [1] * num_fraud +
        [0] * num_legit
    )

    random.shuffle(fraud_flags)

    curr_time = base_time

    # ---------------------------------------------------------
    # Transaction generation
    # ---------------------------------------------------------

    for i in range(num_transactions):

        txn_id = f"TXN_{i + 1:06d}"
        is_fraud = fraud_flags[i]

        # Normal transaction arrival pattern
        time_delta_sec = int(
            np.random.exponential(
                scale=45.0
            )
        )

        curr_time += datetime.timedelta(
            seconds=time_delta_sec
        )

        customer = random.choice(
            customers
        )

        if is_fraud:

            # -------------------------------------------------
            # Fraud scenarios
            # -------------------------------------------------

            scenario = random.choice([
                "shared_device",
                "shared_ip",
                "merchant_cluster",
                "location_change",
                "rapid_transaction",
                "moderate_amount_anomaly"
            ])

            # Start with realistic amount.
            # Fraud should NOT always be extremely expensive.
            amount = round(
                max(
                    5.0,
                    np.random.normal(
                        customer_avg_amt[customer],
                        max(
                            10.0,
                            customer_avg_amt[customer] * 0.35
                        )
                    )
                ),
                2
            )

            merchant = random.choice(
                merchants
            )

            device = customer_main_dev[
                customer
            ]

            ip = customer_main_ip[
                customer
            ]

            location = customer_home_loc[
                customer
            ]

            if scenario == "shared_device":

                # Device shared across multiple customers
                device = random.choice(
                    fraud_devices
                )

                merchant = random.choice(
                    merchants
                )

            elif scenario == "shared_ip":

                # Same IP appears across multiple accounts
                ip = random.choice(
                    fraud_ips
                )

                device = random.choice(
                    devices
                )

            elif scenario == "merchant_cluster":

                # Multiple fraud transactions connect
                # through the same merchant.
                merchant = random.choice(
                    list(suspicious_merchants)
                )

                device = random.choice(
                    fraud_devices
                )

                ip = random.choice(
                    fraud_ips
                )

            elif scenario == "location_change":

                # Account used from unusual location
                location = random.choice(
                    [
                        loc for loc in locations
                        if loc != customer_home_loc[customer]
                    ]
                )

                device = random.choice(
                    devices
                )

                ip = random.choice(
                    fraud_ips
                )

            elif scenario == "rapid_transaction":

                # Moderate amount but unusual rapid activity.
                # Timestamp itself is generated normally; the
                # behavioural feature engine detects the pattern
                # from transaction history.

                amount = round(
                    customer_avg_amt[customer] *
                    random.uniform(
                        0.8,
                        2.5
                    ),
                    2
                )

                device = random.choice(
                    fraud_devices
                )

                ip = random.choice(
                    fraud_ips
                )

            elif scenario == "moderate_amount_anomaly":

                amount = round(
                    customer_avg_amt[customer] *
                    random.uniform(
                        2.0,
                        4.0
                    ),
                    2
                )

                device = random.choice(
                    fraud_devices
                )

                ip = random.choice(
                    fraud_ips
                )

            # -------------------------------------------------
            # IMPORTANT:
            # Fraud V features overlap with legitimate values.
            # This prevents trivial classification.
            # -------------------------------------------------

            v_features = np.random.normal(
                loc=0.35,
                scale=1.0,
                size=10
            )

        else:

            # -------------------------------------------------
            # Legitimate transaction
            # -------------------------------------------------

            amount = round(
                max(
                    5.0,
                    float(
                        np.random.normal(
                            loc=customer_avg_amt[customer],
                            scale=max(
                                10.0,
                                customer_avg_amt[customer] * 0.25
                            )
                        )
                    )
                ),
                2
            )

            merchant = random.choice(
                merchants
            )

            # Mostly normal device/IP/location
            if random.random() < 0.92:

                device = customer_main_dev[
                    customer
                ]

                ip = customer_main_ip[
                    customer
                ]

                location = customer_home_loc[
                    customer
                ]

            else:

                device = random.choice(
                    devices
                )

                ip = random.choice(
                    ips
                )

                location = random.choice(
                    locations
                )

            # Legitimate feature distribution
            v_features = np.random.normal(
                loc=0.0,
                scale=1.0,
                size=10
            )

        # -----------------------------------------------------
        # Build transaction record
        # -----------------------------------------------------

        record = {
            "transaction_id": txn_id,
            "customer_id": customer,
            "merchant_id": merchant,
            "amount": amount,
            "timestamp": curr_time.isoformat(),
            "time_seconds": int(
                (
                    curr_time - base_time
                ).total_seconds()
            ),
            "device_id": device,
            "ip_address": ip,
            "location": location,
            "is_fraud": is_fraud
        }

        # Add V1 ... V10
        for k in range(1, 11):

            record[
                f"V{k}"
            ] = round(
                float(
                    v_features[k - 1]
                ),
                4
            )

        records.append(
            record
        )

    return pd.DataFrame(
        records
    )


def main():

    print(
        "Generating synthetic credit card "
        "fraud transaction dataset..."
    )

    df = generate_transactions(
        num_transactions=5000,
        fraud_ratio=0.04,
        seed=42
    )

    os.makedirs(
        "data/raw",
        exist_ok=True
    )

    os.makedirs(
        "data/samples",
        exist_ok=True
    )

    os.makedirs(
        "data/processed",
        exist_ok=True
    )

    raw_path = (
        "data/raw/creditcard_sample.csv"
    )

    sample_path = (
        "data/samples/sample_transactions.csv"
    )

    df.to_csv(
        raw_path,
        index=False
    )

    df.head(200).to_csv(
        sample_path,
        index=False
    )

    print(
        "Dataset successfully created!"
    )

    print(
        f"Raw sample dataset saved to: "
        f"{raw_path} ({len(df)} rows)"
    )

    print(
        f"Sample preview saved to: "
        f"{sample_path}"
    )

    print(
        f"Fraud distribution:\n"
        f"{df['is_fraud'].value_counts(normalize=True)}"
    )


if __name__ == "__main__":
    main()