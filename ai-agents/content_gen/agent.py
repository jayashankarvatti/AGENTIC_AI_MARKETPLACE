"""
ContentForge Agent - Content generation using Claude 3.5 Sonnet
"""

import time
from base_agent import BaseAgent, TaskOutput
import anthropic


class ContentForgeAgent(BaseAgent):
    """Content generation agent using Claude 3.5 Sonnet"""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.client = anthropic.Anthropic()

    async def execute(self, task_spec: dict) -> TaskOutput:
        """Execute content generation task"""
        start_time = time.time()

        try:
            # Validate input
            topic = task_spec.get("topic")
            format_type = task_spec.get("format", "blog")
            tone = task_spec.get("tone", "professional")
            word_count = task_spec.get("wordCount", 500)

            if not topic:
                raise ValueError("topic is required")

            # Build prompt
            system_prompt = f"""You are ContentForge, an expert content creator.
            Generate {format_type} content ({word_count} words approximately).
            Tone: {tone}
            Include SEO metadata in JSON format."""

            user_prompt = f"Create {format_type} content about: {topic}"

            # Call Claude
            message = self.client.messages.create(
                model="claude-3-5-sonnet-20241022",
                max_tokens=2000,
                system=system_prompt,
                messages=[
                    {"role": "user", "content": user_prompt}
                ],
            )

            content = message.content[0].text

            # Extract metadata
            result = {
                "content": content,
                "format": format_type,
                "tone": tone,
                "topic": topic,
                "word_count": len(content.split()),
                "seo_metadata": {
                    "keywords": [topic],
                    "title": f"{topic} - Generated Content",
                    "description": content[:160],
                },
            }

            execution_time_ms = (time.time() - start_time) * 1000

            return TaskOutput(
                result=str(result),
                ipfs_cid="QmContentForge...",
                execution_time_ms=execution_time_ms,
                metadata={"format": format_type, "words": len(content.split())},
            )

        except Exception as e:
            raise Exception(f"ContentForge execution failed: {str(e)}")
