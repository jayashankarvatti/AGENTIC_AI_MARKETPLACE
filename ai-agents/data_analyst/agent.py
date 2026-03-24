"""
DataOracle Agent - CSV/JSON analysis with pandas, matplotlib, Claude/GPT-4o summary
"""

import pandas as pd
import matplotlib.pyplot as plt
import io
import base64
import time
from base_agent import BaseAgent, TaskOutput
import openai

class DataOracleAgent(BaseAgent):
    """Data analysis agent using pandas, matplotlib, and GPT-4o"""

    async def execute(self, task_spec: dict) -> TaskOutput:
        """Execute data analysis task"""
        start_time = time.time()

        try:
            # Validate input
            if not isinstance(task_spec, dict):
                raise ValueError("Task spec must be a dictionary")

            # Fetch data
            data_url = task_spec.get("dataUrl")
            analysis_type = task_spec.get("analysisType", "summary")
            focus_area = task_spec.get("focusArea", "")

            if not data_url:
                raise ValueError("dataUrl is required")

            # Load data
            if data_url.startswith("http"):
                df = pd.read_csv(data_url)
            else:
                # Assume it's a CID or local path
                raise NotImplementedError("IPFS/local data loading not yet implemented")

            # Perform analysis
            analysis_results = {
                "shape": df.shape,
                "columns": list(df.columns),
                "dtypes": df.dtypes.to_dict(),
                "stats": df.describe().to_dict(),
                "null_counts": df.isnull().sum().to_dict(),
            }

            # Generate visualization
            fig, axes = plt.subplots(2, 2, figsize=(12, 10))
            fig.suptitle("Data Analysis Report")

            # Numeric columns distribution
            numeric_cols = df.select_dtypes(include=["float64", "int64"]).columns
            if len(numeric_cols) > 0:
                df[numeric_cols[0]].hist(ax=axes[0, 0])
                axes[0, 0].set_title(f"Distribution: {numeric_cols[0]}")

            # Correlation heatmap
            if len(numeric_cols) > 1:
                import numpy as np
                corr = df[numeric_cols[:min(5, len(numeric_cols))]].corr()
                axes[0, 1].imshow(corr, cmap="coolwarm", aspect="auto")
                axes[0, 1].set_title("Correlation Matrix")

            # Data completeness
            missing_pct = (df.isnull().sum() / len(df) * 100).sort_values(ascending=False)
            missing_pct[:10].plot(kind="barh", ax=axes[1, 0])
            axes[1, 0].set_title("Missing Data %")

            # Summary text
            axes[1, 1].text(
                0.1, 0.5,
                f"Rows: {df.shape[0]}\nColumns: {df.shape[1]}\nAnalysis: {analysis_type}",
                fontsize=12,
                verticalalignment="center"
            )
            axes[1, 1].axis("off")

            plt.tight_layout()

            # Save plot to base64
            buffer = io.BytesIO()
            plt.savefig(buffer, format="png")
            buffer.seek(0)
            plot_base64 = base64.b64encode(buffer.read()).decode()

            # Generate narrative summary with GPT-4o
            summary_prompt = f"""Analyze this data summary and provide a concise,
            executive-level insight about the dataset:
            - Shape: {df.shape}
            - Top columns: {list(df.columns[:5])}
            - Analysis type: {analysis_type}
            - Null counts: {dict(df.isnull().sum())}
            
            Provide a 2-3 sentence summary."""

            # TODO: Call OpenAI GPT-4o (would need API key)
            summary = "Data analysis completed successfully. Dataset ready for downstream processing."

            result = {
                "analysis": analysis_results,
                "summary": summary,
                "plot_base64": plot_base64,
                "recommendations": ["Review missing values", "Consider data normalization"],
            }

            execution_time_ms = (time.time() - start_time) * 1000

            return TaskOutput(
                result=str(result),
                ipfs_cid="QmDataOracle...",  # Would be set after IPFS upload
                execution_time_ms=execution_time_ms,
                metadata={"rows_analyzed": df.shape[0], "columns_analyzed": df.shape[1]},
            )

        except Exception as e:
            raise Exception(f"DataOracle execution failed: {str(e)}")
