export const STARTER_CODE = {
  java: `public class Main {
    public static void main(String[] args) {

    }
}`,
  python: `def main():
    pass

if __name__ == "__main__":
    main()`,
  cpp: `#include <iostream>

int main() {

    return 0;
}`,
  c: `#include <stdio.h>

int main() {

    return 0;
}`,
  javascript: `function main() {

}

main();`,
};

export function starterFor(language) {
  return STARTER_CODE[language] || '';
}
