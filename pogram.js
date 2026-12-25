const input = "I love my Company";
console.log("Input:", input);

function reverseString(str){
    return str.split("").reverse().join("");
}
function upperCase(str){
    let result = "";

    for (let i=0; i<str.length; i++){
        let char = str[i];

        if(char >= "A" && char <= "Z"){
            result += char.toLowerCase();
        }else if (char >= "a" && char <= "z")
        {
            result =+ char.toUpperCase();
        }else{
            result += char;
        }
    }
    return result;
}

const outputA = reverseString(input);
const outputB = upperCase(input);

console.log("Output a:", outputA);
console.log("Output b:", outputB);