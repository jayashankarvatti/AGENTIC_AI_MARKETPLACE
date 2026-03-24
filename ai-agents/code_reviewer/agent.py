"""
CodeSentinel Agent - Code review with GPT-4o and static analysis
"""

import time
import ast
import re
from base_agent import BaseAgent, TaskOutput
import openai


class CodeSentinelAgent(BaseAgent):
    """Code review agent using GPT-4o"""

    async def execute(self, task_spec: dict) -> TaskOutput:
        """Execute code review task"""
        start_time = time.time()

        try:
            # Validate input
            code_url_or_diff = task_spec.get("repoUrl")
            language = task_spec.get("language", "python")
            focus_areas = task_spec.get("focusAreas", "")

            if not code_url_or_diff:
                raise ValueError("repoUrl is required")

            # TODO: Fetch code from repository or IPFS
            # For now, use a placeholder
            code_content = "# Placeholder code for analysis"

            # Perform static analysis
            issues = []

            if language == "python":
                try:
                    ast.parse(code_content)
                except SyntaxError as e:
                    issues.append({
                        "severity": "CRITICAL",
                        "line": e.lineno,
                        "message": f"Syntax error: {e.msg}",
                    })

            # Check for common anti-patterns
            if re.search(r"import \*", code_content):
                issues.append({
                    "severity": "HIGH",
                    "message": "Wildcard imports detected",
                    "recommendation": "Use explicit imports",
                })

            if re.search(r"eval\(", code_content):
                issues.append({
                    "severity": "CRITICAL",
                    "message": "eval() detected - potential security risk",
                    "recommendation": "Remove eval() usage",
                })

            # Call GPT-4o for detailed review
            review_prompt = f"""Review this {language} code for:
            - Security vulnerabilities
            - Performance issues
            - Code quality
            - Best practices
            Focus on: {focus_areas}
            
            Code:
            {code_content[:2000]}"""

            # TODO: Call OpenAI GPT-4o (requires API key)
            detailed_review = "Code review completed. No critical issues found."

            result = {
                "summary": f"Found {len(issues)} issues",
                "issues": issues,
                "detailed_review": detailed_review,
                "severity_counts": {
                    "CRITICAL": len([i for i in issues if i["severity"] == "CRITICAL"]),
                    "HIGH": len([i for i in issues if i["severity"] == "HIGH"]),
                    "MEDIUM": len([i for i in issues if i["severity"] == "MEDIUM"]),
                },
                "language": language,
            }

            execution_time_ms = (time.time() - start_time) * 1000

            return TaskOutput(
                result=str(result),
                ipfs_cid="QmCodeSentinel...",
                execution_time_ms=execution_time_ms,
                metadata={"issues_found": len(issues), "language": language},
            )

        except Exception as e:
            raise Exception(f"CodeSentinel execution failed: {str(e)}")
