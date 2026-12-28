import './dom';
import { compileDesign } from './compile-design';

/** Reads a design as JSON from standard input and writes a `CompiledDesign` to standard output. */
async function main() {
  let input = '';
  for await (const chunk of process.stdin.setEncoding('utf8')) input += chunk;
  process.stdout.write(JSON.stringify(await compileDesign(JSON.parse(input))));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
